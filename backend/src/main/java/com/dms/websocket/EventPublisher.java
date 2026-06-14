package com.dms.websocket;

import com.dms.dto.AlertResponse;
import com.dms.dto.IncidentResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class EventPublisher {

    private final SimpMessagingTemplate messagingTemplate;

    public void broadcastIncident(IncidentResponse incident) {
        messagingTemplate.convertAndSend("/topic/incidents", incident);
    }

    public void broadcastAlert(AlertResponse alert) {
        messagingTemplate.convertAndSend("/topic/alerts", alert);
    }

    public void broadcastResourceUpdate(Object payload) {
        messagingTemplate.convertAndSend("/topic/resources", payload);
    }

    public void broadcastTeamUpdate(Object payload) {
        messagingTemplate.convertAndSend("/topic/teams", payload);
    }
}
