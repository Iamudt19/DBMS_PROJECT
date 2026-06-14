package com.dms.service;

import com.dms.dto.AlertRequest;
import com.dms.dto.AlertResponse;
import com.dms.model.Alert;
import com.dms.model.Incident;
import com.dms.model.User;
import com.dms.repository.AlertRepository;
import com.dms.repository.IncidentRepository;
import com.dms.repository.UserRepository;
import com.dms.websocket.EventPublisher;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AlertService {

    private final AlertRepository alertRepository;
    private final IncidentRepository incidentRepository;
    private final UserRepository userRepository;
    private final EventPublisher eventPublisher;

    @Transactional
    public AlertResponse createAlert(AlertRequest request) {
        Alert alert = new Alert();
        alert.setMessage(request.getMessage());
        alert.setSeverity(request.getSeverity());
        alert.setType(request.getType());
        alert.setAcknowledged(false);

        if (request.getIncidentId() != null) {
            Incident incident = incidentRepository.findById(request.getIncidentId())
                    .orElseThrow(() -> new RuntimeException("Incident not found"));
            alert.setIncident(incident);
        }

        Alert saved = alertRepository.save(alert);
        AlertResponse response = AlertResponse.from(saved);
        eventPublisher.broadcastAlert(response);
        return response;
    }

    @Transactional
    public void createCriticalAlert(Incident incident) {
        Alert alert = new Alert();
        alert.setIncident(incident);
        alert.setMessage("CRITICAL INCIDENT: " + incident.getTitle() + " — Immediate response required at " + incident.getLocationName());
        alert.setSeverity(Alert.Severity.CRITICAL);
        alert.setType(Alert.AlertType.SYSTEM);
        alert.setAcknowledged(false);
        Alert saved = alertRepository.save(alert);
        eventPublisher.broadcastAlert(AlertResponse.from(saved));
    }

    @Transactional(readOnly = true)
    public Page<AlertResponse> getAlerts(Boolean acknowledged, Pageable pageable) {
        if (acknowledged != null) {
            return alertRepository.findByAcknowledged(acknowledged, pageable).map(AlertResponse::from);
        }
        return alertRepository.findByOrderBySentAtDesc(pageable).map(AlertResponse::from);
    }

    @Transactional(readOnly = true)
    public List<AlertResponse> getUnreadAlerts() {
        return alertRepository.findByAcknowledgedFalseOrderBySentAtDesc()
                .stream().map(AlertResponse::from).collect(Collectors.toList());
    }

    public long getUnreadCount() {
        return alertRepository.countByAcknowledgedFalse();
    }

    @Transactional
    public AlertResponse acknowledgeAlert(Long id, String userEmail) {
        Alert alert = alertRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Alert not found: " + id));
        alert.setAcknowledged(true);
        User user = userRepository.findByEmail(userEmail).orElse(null);
        alert.setAcknowledgedBy(user);
        return AlertResponse.from(alertRepository.save(alert));
    }
}
