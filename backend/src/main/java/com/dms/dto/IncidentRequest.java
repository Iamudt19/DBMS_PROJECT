package com.dms.dto;

import com.dms.model.Incident;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.DecimalMax;
import lombok.Data;

import java.math.BigDecimal;

@Data
public class IncidentRequest {
    @NotBlank
    private String title;
    private String description;
    @NotNull
    private Incident.IncidentType type;
    @NotNull
    private Incident.Severity severity;
    private Incident.Status status;

    @DecimalMin(value = "-90.0", message = "Latitude must be between -90 and 90")
    @DecimalMax(value = "90.0", message = "Latitude must be between -90 and 90")
    private BigDecimal latitude;

    @DecimalMin(value = "-180.0", message = "Longitude must be between -180 and 180")
    @DecimalMax(value = "180.0", message = "Longitude must be between -180 and 180")
    private BigDecimal longitude;

    private String locationName;
    private Long assignedTeamId;
}
