package com.dms.dto;

import com.dms.model.Incident;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
public class IncidentResponse {
    private Long id;
    private String title;
    private String description;
    private Incident.IncidentType type;
    private Incident.Severity severity;
    private Incident.Status status;
    private BigDecimal latitude;
    private BigDecimal longitude;
    private String locationName;
    private String reportedByName;
    private Long reportedById;
    private String assignedTeamName;
    private Long assignedTeamId;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private LocalDateTime resolvedAt;

    public static IncidentResponse from(Incident i) {
        IncidentResponse r = new IncidentResponse();
        r.setId(i.getId());
        r.setTitle(i.getTitle());
        r.setDescription(i.getDescription());
        r.setType(i.getType());
        r.setSeverity(i.getSeverity());
        r.setStatus(i.getStatus());
        r.setLatitude(i.getLatitude());
        r.setLongitude(i.getLongitude());
        r.setLocationName(i.getLocationName());
        r.setCreatedAt(i.getCreatedAt());
        r.setUpdatedAt(i.getUpdatedAt());
        r.setResolvedAt(i.getResolvedAt());
        if (i.getReportedBy() != null) {
            r.setReportedByName(i.getReportedBy().getName());
            r.setReportedById(i.getReportedBy().getId());
        }
        if (i.getAssignedTeam() != null) {
            r.setAssignedTeamName(i.getAssignedTeam().getName());
            r.setAssignedTeamId(i.getAssignedTeam().getId());
        }
        return r;
    }
}
