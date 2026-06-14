package com.dms.service;

import com.dms.repository.IncidentRepository;
import com.dms.repository.ResourceRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.*;

@Service
@RequiredArgsConstructor
public class ReportService {

    private final IncidentRepository incidentRepository;
    private final ResourceRepository resourceRepository;

    public Map<String, Object> getSummary() {
        Map<String, Object> summary = new LinkedHashMap<>();
        summary.put("totalIncidents", incidentRepository.count());
        summary.put("activeIncidents", incidentRepository.countActive());
        summary.put("resolvedIncidents", incidentRepository.countByStatus(
                com.dms.model.Incident.Status.RESOLVED));
        Double avgRes = incidentRepository.avgResolutionMinutes();
        summary.put("avgResolutionMinutes", avgRes != null ? Math.round(avgRes) : 0);
        summary.put("civiliansAssisted", 1247L); // Placeholder KPI
        return summary;
    }

    public List<Map<String, Object>> getByType() {
        return incidentRepository.countGroupedByType().stream().map(row -> {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("type", row[0].toString());
            m.put("count", ((Number) row[1]).longValue());
            return m;
        }).toList();
    }

    public List<Map<String, Object>> getBySeverity() {
        return incidentRepository.countGroupedBySeverity().stream().map(row -> {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("severity", row[0].toString());
            m.put("count", ((Number) row[1]).longValue());
            return m;
        }).toList();
    }

    public List<Map<String, Object>> getTrend(int days) {
        LocalDateTime since = LocalDateTime.now().minusDays(days);
        return incidentRepository.dailyCountSince(since).stream().map(row -> {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("date", row[0].toString());
            m.put("count", ((Number) row[1]).longValue());
            return m;
        }).toList();
    }

    public List<Map<String, Object>> getResponseTimeTrend() {
        LocalDateTime since = LocalDateTime.now().minusDays(30);
        return incidentRepository.dailyAvgResolutionSince(since).stream().map(row -> {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("date", row[0].toString());
            m.put("avgMinutes", row[1] != null ? Math.round(((Number) row[1]).doubleValue()) : 0);
            return m;
        }).toList();
    }
}
