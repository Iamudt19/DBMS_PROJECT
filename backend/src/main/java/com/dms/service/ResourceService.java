package com.dms.service;

import com.dms.dto.AssignResourceRequest;
import com.dms.dto.ResourceRequest;
import com.dms.model.*;
import com.dms.repository.*;
import com.dms.websocket.EventPublisher;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class ResourceService {

    private final ResourceRepository resourceRepository;
    private final IncidentRepository incidentRepository;
    private final IncidentResourceRepository incidentResourceRepository;
    private final EventPublisher eventPublisher;

    @Transactional(readOnly = true)
    public Page<Resource> getAll(Pageable pageable) {
        return resourceRepository.findAll(pageable);
    }

    @Transactional(readOnly = true)
    public Resource getById(Long id) {
        return resourceRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Resource not found: " + id));
    }

    @Transactional
    public Resource create(ResourceRequest request) {
        Resource r = Resource.builder()
                .name(request.getName())
                .category(request.getCategory())
                .totalCount(request.getTotalCount())
                .availableCount(request.getAvailableCount())
                .deployedCount(request.getDeployedCount() != null ? request.getDeployedCount() : 0)
                .unit(request.getUnit())
                .build();
        Resource saved = resourceRepository.save(r);
        eventPublisher.broadcastResourceUpdate(saved);
        return saved;
    }

    @Transactional
    public Resource update(Long id, ResourceRequest request) {
        Resource r = getById(id);
        r.setName(request.getName());
        r.setCategory(request.getCategory());
        r.setTotalCount(request.getTotalCount());
        r.setAvailableCount(request.getAvailableCount());
        if (request.getDeployedCount() != null) r.setDeployedCount(request.getDeployedCount());
        r.setUnit(request.getUnit());
        Resource saved = resourceRepository.save(r);
        eventPublisher.broadcastResourceUpdate(saved);
        return saved;
    }

    @Transactional
    public void delete(Long id) {
        if (!resourceRepository.existsById(id)) throw new RuntimeException("Resource not found: " + id);
        resourceRepository.deleteById(id);
        eventPublisher.broadcastResourceUpdate(id);
    }

    @Transactional(readOnly = true)
    public List<Map<String, Object>> getAvailability() {
        return resourceRepository.findAll().stream().map(r -> {
            Map<String, Object> m = new HashMap<>();
            m.put("id", r.getId());
            m.put("name", r.getName());
            m.put("category", r.getCategory());
            m.put("total", r.getTotalCount());
            m.put("available", r.getAvailableCount());
            m.put("deployed", r.getDeployedCount());
            m.put("unit", r.getUnit());
            m.put("availabilityPct", r.getTotalCount() > 0
                    ? (r.getAvailableCount() * 100.0 / r.getTotalCount()) : 0);
            return m;
        }).toList();
    }

    @Transactional
    public IncidentResource assignResource(Long incidentId, AssignResourceRequest request) {
        Incident incident = incidentRepository.findById(incidentId)
                .orElseThrow(() -> new RuntimeException("Incident not found: " + incidentId));
        Resource resource = resourceRepository.findById(request.getResourceId())
                .orElseThrow(() -> new RuntimeException("Resource not found: " + request.getResourceId()));

        if (resource.getAvailableCount() < request.getQuantity()) {
            throw new RuntimeException("Insufficient available resources. Available: " + resource.getAvailableCount());
        }

        resource.setAvailableCount(resource.getAvailableCount() - request.getQuantity());
        resource.setDeployedCount(resource.getDeployedCount() + request.getQuantity());
        resourceRepository.save(resource);

        IncidentResource ir = IncidentResource.builder()
                .incident(incident)
                .resource(resource)
                .quantityUsed(request.getQuantity())
                .build();
        IncidentResource saved = incidentResourceRepository.save(ir);
        eventPublisher.broadcastResourceUpdate(resource);
        return saved;
    }
}
