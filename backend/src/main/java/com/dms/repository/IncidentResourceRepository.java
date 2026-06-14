package com.dms.repository;

import com.dms.model.IncidentResource;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface IncidentResourceRepository extends JpaRepository<IncidentResource, Long> {
    List<IncidentResource> findByIncidentId(Long incidentId);
    List<IncidentResource> findByResourceId(Long resourceId);
}
