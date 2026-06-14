package com.dms.controller;

import com.dms.dto.AIAllocationResponse;
import com.dms.service.AIAllocationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/ai")
@RequiredArgsConstructor
public class AIAllocationController {

    private final AIAllocationService aiAllocationService;

    /**
     * GET /api/ai/recommend/{incidentId}
     * Returns AI recommendation for team + resources without applying anything.
     * All authenticated users can view recommendations.
     */
    @GetMapping("/recommend/{incidentId}")
    public ResponseEntity<AIAllocationResponse> recommend(@PathVariable Long incidentId) {
        return ResponseEntity.ok(aiAllocationService.recommend(incidentId));
    }

    /**
     * POST /api/ai/apply/{incidentId}
     * Runs AI engine AND auto-assigns the best team to the incident.
     * Requires ADMIN or OPERATOR role.
     */
    @PostMapping("/apply/{incidentId}")
    @PreAuthorize("hasAnyRole('ADMIN','OPERATOR')")
    public ResponseEntity<AIAllocationResponse> autoApply(@PathVariable Long incidentId) {
        return ResponseEntity.ok(aiAllocationService.autoApply(incidentId));
    }
}
