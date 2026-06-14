package com.dms.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class AssignResourceRequest {
    @NotNull
    private Long resourceId;
    @NotNull
    private Integer quantity;
}
