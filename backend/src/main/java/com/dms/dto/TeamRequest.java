package com.dms.dto;

import com.dms.model.Team;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class TeamRequest {
    @NotBlank
    private String name;
    @NotBlank
    private String type;
    @NotBlank
    private String leadName;
    @NotBlank
    private String contact;
    private Team.Status status;
    @NotNull
    private Integer capacity;
    private Integer currentLoad;
}
