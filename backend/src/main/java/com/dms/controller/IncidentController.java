package com.dms.controller;

import com.dms.dto.AssignResourceRequest;
import com.dms.dto.IncidentRequest;
import com.dms.dto.IncidentResponse;
import com.dms.model.Incident;
import com.dms.repository.IncidentLogRepository;
import com.dms.service.IncidentService;
import com.dms.service.ResourceService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/incidents")
@RequiredArgsConstructor
public class IncidentController {

    private final IncidentService incidentService;
    private final ResourceService resourceService;
    private final IncidentLogRepository incidentLogRepository;

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN','OPERATOR')")
    public ResponseEntity<IncidentResponse> create(@Valid @RequestBody IncidentRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(incidentService.createIncident(request));
    }

    @GetMapping
    public ResponseEntity<Page<IncidentResponse>> getAll(
            @RequestParam(required = false) Incident.Severity severity,
            @RequestParam(required = false) Incident.Status status,
            @RequestParam(required = false) Incident.IncidentType type,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime to,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "desc") String sortDir) {
        Sort sort = sortDir.equalsIgnoreCase("asc") ? Sort.by(sortBy).ascending() : Sort.by(sortBy).descending();
        return ResponseEntity.ok(incidentService.getIncidents(severity, status, type, from, to, PageRequest.of(page, size, sort)));
    }

    @GetMapping("/recent")
    public ResponseEntity<List<IncidentResponse>> getRecent() {
        return ResponseEntity.ok(incidentService.getRecentIncidents());
    }

    @GetMapping("/{id}")
    public ResponseEntity<IncidentResponse> getById(@PathVariable Long id) {
        return ResponseEntity.ok(incidentService.getIncident(id));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','OPERATOR')")
    public ResponseEntity<IncidentResponse> update(@PathVariable Long id,
                                                    @Valid @RequestBody IncidentRequest request) {
        return ResponseEntity.ok(incidentService.updateIncident(id, request));
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('ADMIN','OPERATOR')")
    public ResponseEntity<IncidentResponse> updateStatus(@PathVariable Long id,
                                                          @RequestParam Incident.Status status) {
        return ResponseEntity.ok(incidentService.updateStatus(id, status));
    }

    @PostMapping("/{id}/assign-team")
    @PreAuthorize("hasAnyRole('ADMIN','OPERATOR')")
    public ResponseEntity<IncidentResponse> assignTeam(@PathVariable Long id,
                                                        @RequestParam Long teamId) {
        return ResponseEntity.ok(incidentService.assignTeam(id, teamId));
    }

    @PostMapping("/{id}/assign-resource")
    @PreAuthorize("hasAnyRole('ADMIN','OPERATOR')")
    public ResponseEntity<?> assignResource(@PathVariable Long id,
                                             @RequestBody AssignResourceRequest request) {
        return ResponseEntity.ok(resourceService.assignResource(id, request));
    }

    @GetMapping("/{id}/logs")
    public ResponseEntity<?> getLogs(@PathVariable Long id) {
        return ResponseEntity.ok(incidentLogRepository.findByIncidentIdOrderByTimestampDesc(id));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        incidentService.deleteIncident(id);
        return ResponseEntity.noContent().build();
    }
}
