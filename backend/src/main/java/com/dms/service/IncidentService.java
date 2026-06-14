package com.dms.service;

import com.dms.dto.IncidentRequest;
import com.dms.dto.IncidentResponse;
import com.dms.model.*;
import com.dms.repository.*;
import com.dms.websocket.EventPublisher;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class IncidentService {

    private final IncidentRepository incidentRepository;
    private final TeamRepository teamRepository;
    private final UserRepository userRepository;
    private final IncidentLogRepository incidentLogRepository;
    private final EventPublisher eventPublisher;
    private final AlertService alertService;

    @Transactional
    public IncidentResponse createIncident(IncidentRequest request) {
        Incident incident = new Incident();
        mapRequestToIncident(request, incident);

        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        userRepository.findByEmail(email).ifPresent(incident::setReportedBy);

        Incident saved = incidentRepository.save(incident);
        logAction(saved, "Incident Created", email, "New incident reported: " + saved.getTitle());

        if (saved.getSeverity() == Incident.Severity.CRITICAL) {
            alertService.createCriticalAlert(saved);
        }

        IncidentResponse response = IncidentResponse.from(saved);
        eventPublisher.broadcastIncident(response);
        return response;
    }

    @Transactional(readOnly = true)
    public Page<IncidentResponse> getIncidents(Incident.Severity severity,
                                                Incident.Status status,
                                                Incident.IncidentType type,
                                                LocalDateTime from,
                                                LocalDateTime to,
                                                Pageable pageable) {
        Specification<Incident> spec = Specification.where(null);
        if (severity != null) spec = spec.and((r, q, cb) -> cb.equal(r.get("severity"), severity));
        if (status != null) spec = spec.and((r, q, cb) -> cb.equal(r.get("status"), status));
        if (type != null) spec = spec.and((r, q, cb) -> cb.equal(r.get("type"), type));
        if (from != null) spec = spec.and((r, q, cb) -> cb.greaterThanOrEqualTo(r.get("createdAt"), from));
        if (to != null) spec = spec.and((r, q, cb) -> cb.lessThanOrEqualTo(r.get("createdAt"), to));

        return incidentRepository.findAll(spec, pageable).map(IncidentResponse::from);
    }

    @Transactional(readOnly = true)
    public IncidentResponse getIncident(Long id) {
        return IncidentResponse.from(incidentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Incident not found: " + id)));
    }

    @Transactional
    public IncidentResponse updateIncident(Long id, IncidentRequest request) {
        Incident incident = incidentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Incident not found: " + id));
        mapRequestToIncident(request, incident);
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        Incident saved = incidentRepository.save(incident);
        logAction(saved, "Incident Updated", email, "Incident fields updated.");
        IncidentResponse response = IncidentResponse.from(saved);
        eventPublisher.broadcastIncident(response);
        return response;
    }

    @Transactional
    public IncidentResponse updateStatus(Long id, Incident.Status newStatus) {
        Incident incident = incidentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Incident not found: " + id));
        Incident.Status old = incident.getStatus();
        incident.setStatus(newStatus);
        if (newStatus == Incident.Status.RESOLVED && incident.getResolvedAt() == null) {
            incident.setResolvedAt(LocalDateTime.now());
        }
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        Incident saved = incidentRepository.save(incident);
        logAction(saved, "Status Updated: " + newStatus, email, "Changed from " + old + " to " + newStatus);
        IncidentResponse response = IncidentResponse.from(saved);
        eventPublisher.broadcastIncident(response);
        return response;
    }

    @Transactional
    public IncidentResponse assignTeam(Long incidentId, Long teamId) {
        Incident incident = incidentRepository.findById(incidentId)
                .orElseThrow(() -> new RuntimeException("Incident not found: " + incidentId));
        Team team = teamRepository.findById(teamId)
                .orElseThrow(() -> new RuntimeException("Team not found: " + teamId));
        incident.setAssignedTeam(team);
        incident.setStatus(Incident.Status.RESPONDING);
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        Incident saved = incidentRepository.save(incident);
        logAction(saved, "Team Assigned", email, "Team '" + team.getName() + "' assigned.");
        IncidentResponse response = IncidentResponse.from(saved);
        eventPublisher.broadcastIncident(response);
        return response;
    }

    @Transactional
    public void deleteIncident(Long id) {
        if (!incidentRepository.existsById(id)) {
            throw new RuntimeException("Incident not found: " + id);
        }
        incidentRepository.deleteById(id);
    }

    @Transactional(readOnly = true)
    public List<IncidentResponse> getRecentIncidents() {
        return incidentRepository.findTop10ByOrderByCreatedAtDesc()
                .stream().map(IncidentResponse::from).collect(Collectors.toList());
    }

    private void mapRequestToIncident(IncidentRequest req, Incident incident) {
        incident.setTitle(req.getTitle());
        incident.setDescription(req.getDescription());
        incident.setType(req.getType());
        incident.setSeverity(req.getSeverity());
        if (req.getStatus() != null) incident.setStatus(req.getStatus());
        incident.setLatitude(req.getLatitude());
        incident.setLongitude(req.getLongitude());
        incident.setLocationName(req.getLocationName());
        if (req.getAssignedTeamId() != null) {
            teamRepository.findById(req.getAssignedTeamId()).ifPresent(incident::setAssignedTeam);
        }
    }

    private void logAction(Incident incident, String action, String performedBy, String notes) {
        IncidentLog log = IncidentLog.builder()
                .incident(incident)
                .action(action)
                .performedBy(performedBy)
                .notes(notes)
                .build();
        incidentLogRepository.save(log);
    }
}
