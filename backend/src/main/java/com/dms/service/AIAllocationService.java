package com.dms.service;

import com.dms.dto.AIAllocationResponse;
import com.dms.model.Incident;
import com.dms.model.Resource;
import com.dms.model.Team;
import com.dms.repository.IncidentRepository;
import com.dms.repository.ResourceRepository;
import com.dms.repository.TeamRepository;
import com.dms.websocket.EventPublisher;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.stream.Collectors;

/**
 * AI Resource Allocation Engine
 *
 * Uses a weighted scoring algorithm to match incidents to teams and resources:
 *
 *  TEAM SCORE (0–100):
 *    - Type match (incident type → team specialty):     0–50 pts
 *    - Availability (STANDBY > DEPLOYED > UNAVAILABLE): 0–30 pts
 *    - Spare capacity ratio:                            0–20 pts
 *
 *  RESOURCE SCORE (0–100):
 *    - Category relevance to incident type:             0–60 pts
 *    - Availability ratio (available/total):            0–40 pts
 *
 *  SEVERITY MULTIPLIER applied to suggested quantities:
 *    CRITICAL=1.5x | HIGH=1.2x | MEDIUM=1.0x | LOW=0.7x
 */
@Service
@RequiredArgsConstructor
public class AIAllocationService {

    private final IncidentRepository incidentRepository;
    private final TeamRepository teamRepository;
    private final ResourceRepository resourceRepository;
    private final IncidentService incidentService;
    private final EventPublisher eventPublisher;

    // ── Type → preferred team keywords ────────────────────────────────────
    private static final Map<Incident.IncidentType, List<String>> TEAM_TYPE_MAP = Map.of(
        Incident.IncidentType.FIRE,           List.of("fire", "hazmat", "rescue"),
        Incident.IncidentType.FLOOD,          List.of("rescue", "search", "swift"),
        Incident.IncidentType.EARTHQUAKE,     List.of("rescue", "search", "engineering"),
        Incident.IncidentType.CHEMICAL,       List.of("hazmat", "fire", "chemical"),
        Incident.IncidentType.MEDICAL,        List.of("medical", "health", "triage"),
        Incident.IncidentType.INFRASTRUCTURE, List.of("engineering", "infrastructure", "structural"),
        Incident.IncidentType.OTHER,          List.of("rescue", "emergency", "response")
    );

    // ── Type → preferred resource categories ──────────────────────────────
    private static final Map<Incident.IncidentType, List<String>> RESOURCE_CATEGORY_MAP = Map.of(
        Incident.IncidentType.FIRE,           List.of("vehicles", "safety gear", "aircraft"),
        Incident.IncidentType.FLOOD,          List.of("equipment", "aircraft", "vehicles"),
        Incident.IncidentType.EARTHQUAKE,     List.of("medical", "aircraft", "vehicles"),
        Incident.IncidentType.CHEMICAL,       List.of("safety gear", "medical", "equipment"),
        Incident.IncidentType.MEDICAL,        List.of("medical", "vehicles"),
        Incident.IncidentType.INFRASTRUCTURE, List.of("vehicles", "equipment", "medical"),
        Incident.IncidentType.OTHER,          List.of("vehicles", "medical", "equipment")
    );

    // ── Type → preferred resource name keywords ────────────────────────────
    private static final Map<Incident.IncidentType, List<String>> RESOURCE_NAME_MAP = Map.of(
        Incident.IncidentType.FIRE,           List.of("fire truck", "hazmat suit", "helicopter"),
        Incident.IncidentType.FLOOD,          List.of("water pump", "helicopter", "boat"),
        Incident.IncidentType.EARTHQUAKE,     List.of("medical kit", "helicopter", "ambulance"),
        Incident.IncidentType.CHEMICAL,       List.of("hazmat suit", "medical kit", "pump"),
        Incident.IncidentType.MEDICAL,        List.of("ambulance", "medical kit"),
        Incident.IncidentType.INFRASTRUCTURE, List.of("ambulance", "medical kit", "fire truck"),
        Incident.IncidentType.OTHER,          List.of("ambulance", "medical kit", "vehicle")
    );

    // ── Severity → quantity multiplier ────────────────────────────────────
    private static final Map<Incident.Severity, Double> SEVERITY_MULTIPLIER = Map.of(
        Incident.Severity.CRITICAL, 1.5,
        Incident.Severity.HIGH,     1.2,
        Incident.Severity.MEDIUM,   1.0,
        Incident.Severity.LOW,      0.7
    );

    /**
     * Generate AI allocation recommendation for an incident (read-only, no DB writes).
     */
    @Transactional(readOnly = true)
    public AIAllocationResponse recommend(Long incidentId) {
        Incident incident = incidentRepository.findById(incidentId)
            .orElseThrow(() -> new RuntimeException("Incident not found: " + incidentId));

        List<Team> allTeams = teamRepository.findAll();
        List<Resource> allResources = resourceRepository.findAll();

        return buildAllocation(incident, allTeams, allResources, false);
    }

    /**
     * Auto-apply: recommend AND apply best team assignment to the incident.
     */
    @Transactional
    public AIAllocationResponse autoApply(Long incidentId) {
        Incident incident = incidentRepository.findById(incidentId)
            .orElseThrow(() -> new RuntimeException("Incident not found: " + incidentId));

        List<Team> allTeams = teamRepository.findAll();
        List<Resource> allResources = resourceRepository.findAll();

        AIAllocationResponse allocation = buildAllocation(incident, allTeams, allResources, true);

        // Apply the team assignment if a good team was found
        if (allocation.getRecommendedTeam() != null && allocation.getConfidenceScore() >= 40) {
            Long teamId = allocation.getRecommendedTeam().getTeamId();
            incidentService.assignTeam(incidentId, teamId);
        }

        return allocation;
    }

    // ── Core scoring logic ─────────────────────────────────────────────────

    private AIAllocationResponse buildAllocation(Incident incident,
                                                  List<Team> allTeams,
                                                  List<Resource> allResources,
                                                  boolean autoApplied) {
        List<String> reasoning = new ArrayList<>();
        reasoning.add(String.format("Analysing %s incident '%s' [%s severity]",
            incident.getType(), incident.getTitle(), incident.getSeverity()));

        // ── Score teams ────────────────────────────────────────────────────
        List<AIAllocationResponse.TeamRecommendation> teamScores = allTeams.stream()
            .map(t -> scoreTeam(t, incident))
            .sorted(Comparator.comparingInt(AIAllocationResponse.TeamRecommendation::getScore).reversed())
            .collect(Collectors.toList());

        AIAllocationResponse.TeamRecommendation bestTeam = teamScores.isEmpty() ? null : teamScores.get(0);

        if (bestTeam != null) {
            reasoning.add(String.format("Best team: '%s' (score %d/100) — %s",
                bestTeam.getTeamName(), bestTeam.getScore(), bestTeam.getMatchReason()));
        }

        // ── Score resources ────────────────────────────────────────────────
        List<AIAllocationResponse.ResourceRecommendation> resourceRecs = allResources.stream()
            .map(r -> scoreResource(r, incident))
            .filter(r -> r.getScore() > 10 && r.getAvailableCount() > 0)
            .sorted(Comparator.comparingInt(AIAllocationResponse.ResourceRecommendation::getScore).reversed())
            .limit(4)
            .collect(Collectors.toList());

        resourceRecs.forEach(r -> reasoning.add(String.format(
            "Resource '%s': suggest %d %s (score %d/100) — %s",
            r.getResourceName(), r.getSuggestedQuantity(), r.getCategory(),
            r.getScore(), r.getMatchReason())));

        // ── Overall confidence ─────────────────────────────────────────────
        int teamConf     = bestTeam != null ? bestTeam.getScore() : 0;
        int resourceConf = resourceRecs.isEmpty() ? 0
            : (int) resourceRecs.stream().mapToInt(AIAllocationResponse.ResourceRecommendation::getScore).average().orElse(0);
        int confidence   = (teamConf * 60 + resourceConf * 40) / 100;

        reasoning.add(String.format("Overall confidence: %d%%", confidence));

        return AIAllocationResponse.builder()
            .incidentId(incident.getId())
            .incidentTitle(incident.getTitle())
            .incidentType(incident.getType().name())
            .severity(incident.getSeverity().name())
            .recommendedTeam(bestTeam)
            .recommendedResources(resourceRecs)
            .confidenceScore(confidence)
            .reasoning(reasoning)
            .autoApplied(autoApplied && bestTeam != null && confidence >= 40)
            .build();
    }

    // ── Team scoring (0-100) ───────────────────────────────────────────────
    private AIAllocationResponse.TeamRecommendation scoreTeam(Team team, Incident incident) {
        int score = 0;
        StringBuilder reason = new StringBuilder();

        // 1. Availability (0-30)
        int availScore = switch (team.getStatus()) {
            case STANDBY    -> 30;
            case DEPLOYED   -> 15;
            case UNAVAILABLE -> -50;
        };
        score += availScore;
        reason.append(team.getStatus().name()).append(" status");

        // 2. Type match (0-50)
        List<String> preferredKeywords = TEAM_TYPE_MAP.getOrDefault(incident.getType(), List.of());
        String teamTypeLower = team.getType().toLowerCase();
        long matches = preferredKeywords.stream().filter(teamTypeLower::contains).count();
        int typeScore = (int) Math.min(50, matches * 25);
        score += typeScore;
        if (matches > 0) reason.append(", type match (").append(matches).append(" keywords)");

        // 3. Capacity (0-20)
        int available = team.getCapacity() - team.getCurrentLoad();
        if (team.getCapacity() > 0) {
            int capScore = (int) ((double) available / team.getCapacity() * 20);
            score += capScore;
            reason.append(", ").append(available).append(" slots free");
        }

        score = Math.max(0, Math.min(100, score));

        return AIAllocationResponse.TeamRecommendation.builder()
            .teamId(team.getId())
            .teamName(team.getName())
            .teamType(team.getType())
            .status(team.getStatus().name())
            .capacity(team.getCapacity())
            .currentLoad(team.getCurrentLoad())
            .availableSlots(Math.max(0, team.getCapacity() - team.getCurrentLoad()))
            .score(score)
            .matchReason(reason.toString())
            .build();
    }

    // ── Resource scoring (0-100) ───────────────────────────────────────────
    private AIAllocationResponse.ResourceRecommendation scoreResource(Resource resource, Incident incident) {
        int score = 0;
        StringBuilder reason = new StringBuilder();
        double multiplier = SEVERITY_MULTIPLIER.getOrDefault(incident.getSeverity(), 1.0);

        // 1. Category match (0-40)
        List<String> preferredCategories = RESOURCE_CATEGORY_MAP.getOrDefault(incident.getType(), List.of());
        String catLower = resource.getCategory().toLowerCase();
        if (preferredCategories.contains(catLower)) {
            int rank = preferredCategories.indexOf(catLower);
            int catScore = 40 - (rank * 10);
            score += Math.max(5, catScore);
            reason.append("category match (rank ").append(rank + 1).append(")");
        }

        // 2. Name keyword match (0-20 bonus)
        List<String> nameKeywords = RESOURCE_NAME_MAP.getOrDefault(incident.getType(), List.of());
        String nameLower = resource.getName().toLowerCase();
        long nameMatches = nameKeywords.stream().filter(nameLower::contains).count();
        if (nameMatches > 0) {
            score += Math.min(20, (int)(nameMatches * 15));
            reason.append(", name match");
        }

        // 3. Availability ratio (0-40)
        if (resource.getTotalCount() > 0) {
            double ratio = (double) resource.getAvailableCount() / resource.getTotalCount();
            int avScore = (int) (ratio * 40);
            score += avScore;
            reason.append(", ").append(resource.getAvailableCount()).append(" available");
        }

        score = Math.max(0, Math.min(100, score));

        // Suggested quantity based on severity
        int baseSuggested = switch (incident.getSeverity()) {
            case CRITICAL -> (int)(resource.getAvailableCount() * 0.6);
            case HIGH     -> (int)(resource.getAvailableCount() * 0.4);
            case MEDIUM   -> (int)(resource.getAvailableCount() * 0.25);
            case LOW      -> (int)(resource.getAvailableCount() * 0.1);
        };
        int suggested = Math.max(1, Math.min(baseSuggested, resource.getAvailableCount()));

        return AIAllocationResponse.ResourceRecommendation.builder()
            .resourceId(resource.getId())
            .resourceName(resource.getName())
            .category(resource.getCategory())
            .availableCount(resource.getAvailableCount())
            .suggestedQuantity(suggested)
            .score(score)
            .matchReason(reason.length() > 0 ? reason.toString() : "general availability")
            .build();
    }
}
