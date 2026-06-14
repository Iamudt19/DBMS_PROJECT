package com.dms.dto;

import com.dms.model.Alert;
import lombok.Data;

import java.time.LocalDateTime;

@Data
public class AlertResponse {
    private Long id;
    private Long incidentId;
    private String incidentTitle;
    private String message;
    private Alert.Severity severity;
    private Alert.AlertType type;
    private LocalDateTime sentAt;
    private Boolean acknowledged;
    private String acknowledgedByName;

    public static AlertResponse from(Alert a) {
        AlertResponse r = new AlertResponse();
        r.setId(a.getId());
        r.setMessage(a.getMessage());
        r.setSeverity(a.getSeverity());
        r.setType(a.getType());
        r.setSentAt(a.getSentAt());
        r.setAcknowledged(a.getAcknowledged());
        if (a.getIncident() != null) {
            r.setIncidentId(a.getIncident().getId());
            r.setIncidentTitle(a.getIncident().getTitle());
        }
        if (a.getAcknowledgedBy() != null) {
            r.setAcknowledgedByName(a.getAcknowledgedBy().getName());
        }
        return r;
    }
}
