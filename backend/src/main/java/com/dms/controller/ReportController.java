package com.dms.controller;

import com.dms.model.Incident;
import com.dms.repository.IncidentRepository;
import com.dms.service.ReportService;
import lombok.RequiredArgsConstructor;
import org.apache.commons.csv.CSVFormat;
import org.apache.commons.csv.CSVPrinter;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.method.annotation.StreamingResponseBody;

import java.io.OutputStreamWriter;
import java.io.Writer;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/reports")
@RequiredArgsConstructor
public class ReportController {

    private final ReportService reportService;
    private final IncidentRepository incidentRepository;

    @GetMapping("/summary")
    public ResponseEntity<Map<String, Object>> getSummary() {
        return ResponseEntity.ok(reportService.getSummary());
    }

    @GetMapping("/by-type")
    public ResponseEntity<List<Map<String, Object>>> getByType() {
        return ResponseEntity.ok(reportService.getByType());
    }

    @GetMapping("/by-severity")
    public ResponseEntity<List<Map<String, Object>>> getBySeverity() {
        return ResponseEntity.ok(reportService.getBySeverity());
    }

    @GetMapping("/trend")
    public ResponseEntity<List<Map<String, Object>>> getTrend(
            @RequestParam(defaultValue = "30") int days) {
        return ResponseEntity.ok(reportService.getTrend(days));
    }

    @GetMapping("/response-time-trend")
    public ResponseEntity<List<Map<String, Object>>> getResponseTimeTrend() {
        return ResponseEntity.ok(reportService.getResponseTimeTrend());
    }

    @GetMapping("/export")
    public ResponseEntity<StreamingResponseBody> exportCsv() {
        StreamingResponseBody body = outputStream -> {
            Writer writer = new OutputStreamWriter(outputStream, StandardCharsets.UTF_8);
            try (CSVPrinter printer = new CSVPrinter(writer, CSVFormat.DEFAULT.builder()
                    .setHeader("ID", "Title", "Type", "Severity", "Status",
                               "Location", "Reported By", "Created At", "Resolved At")
                    .build())) {
                List<Incident> incidents = incidentRepository.findAllWithAssociations();
                for (Incident i : incidents) {
                    printer.printRecord(
                            i.getId(), i.getTitle(), i.getType(), i.getSeverity(), i.getStatus(),
                            i.getLocationName(),
                            i.getReportedBy() != null ? i.getReportedBy().getName() : "",
                            i.getCreatedAt(), i.getResolvedAt()
                    );
                }
            }
        };
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=incidents.csv")
                .contentType(MediaType.parseMediaType("text/csv"))
                .body(body);
    }
}
