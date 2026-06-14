package com.dms.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class ResourceRequest {
    @NotBlank
    private String name;
    @NotBlank
    private String category;
    @NotNull
    private Integer totalCount;
    @NotNull
    private Integer availableCount;
    private Integer deployedCount;
    @NotBlank
    private String unit;
}
