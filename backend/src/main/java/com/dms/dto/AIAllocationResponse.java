package com.dms.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AIAllocationResponse {

    private Long incidentId;
    private String incidentTitle;
    private String incidentType;
    private String severity;

    // Recommended team
    private TeamRecommendation recommendedTeam;

    // Recommended resources
    private List<ResourceRecommendation> recommendedResources;

    // Overall confidence score (0-100)
    private int confidenceScore;

    // Human-readable reasoning from the AI engine
    private List<String> reasoning;

    // Whether auto-apply was done
    private boolean autoApplied;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class TeamRecommendation {
        private Long teamId;
        private String teamName;
        private String teamType;
        private String status;
        private int capacity;
        private int currentLoad;
        private int availableSlots;
        private int score;          // 0-100 match score
        private String matchReason;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ResourceRecommendation {
        private Long resourceId;
        private String resourceName;
        private String category;
        private int availableCount;
        private int suggestedQuantity;
        private int score;          // 0-100 relevance score
        private String matchReason;
    }
}
