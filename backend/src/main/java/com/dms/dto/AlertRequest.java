package com.dms.dto;

import com.dms.model.Alert;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class AlertRequest {
    private Long incidentId;
    @NotBlank
    private String message;
    @NotNull
    private Alert.Severity severity;
    @NotNull
    private Alert.AlertType type;
}
