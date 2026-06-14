package com.dms.repository;

import com.dms.model.Incident;
import com.dms.model.Incident.Severity;
import com.dms.model.Incident.Status;
import com.dms.model.Incident.IncidentType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface IncidentRepository extends JpaRepository<Incident, Long>, JpaSpecificationExecutor<Incident> {

    Page<Incident> findByStatus(Status status, Pageable pageable);
    Page<Incident> findBySeverity(Severity severity, Pageable pageable);
    Page<Incident> findByType(IncidentType type, Pageable pageable);

    long countByStatus(Status status);
    long countBySeverity(Severity severity);
    long countByType(IncidentType type);

    @Query("SELECT COUNT(i) FROM Incident i WHERE i.status != 'RESOLVED'")
    long countActive();

    @Query("SELECT AVG(TIMESTAMPDIFF(MINUTE, i.createdAt, i.resolvedAt)) FROM Incident i WHERE i.resolvedAt IS NOT NULL")
    Double avgResolutionMinutes();

    @Query("SELECT i.type, COUNT(i) FROM Incident i GROUP BY i.type")
    List<Object[]> countGroupedByType();

    @Query("SELECT i.severity, COUNT(i) FROM Incident i GROUP BY i.severity")
    List<Object[]> countGroupedBySeverity();

    @Query("SELECT DATE(i.createdAt), COUNT(i) FROM Incident i " +
           "WHERE i.createdAt >= :since GROUP BY DATE(i.createdAt) ORDER BY DATE(i.createdAt)")
    List<Object[]> dailyCountSince(@Param("since") LocalDateTime since);

    @Query("SELECT DATE(i.resolvedAt), AVG(TIMESTAMPDIFF(MINUTE, i.createdAt, i.resolvedAt)) " +
           "FROM Incident i WHERE i.resolvedAt IS NOT NULL AND i.resolvedAt >= :since " +
           "GROUP BY DATE(i.resolvedAt) ORDER BY DATE(i.resolvedAt)")
    List<Object[]> dailyAvgResolutionSince(@Param("since") LocalDateTime since);

    List<Incident> findTop10ByOrderByCreatedAtDesc();

    @Query("SELECT i FROM Incident i LEFT JOIN FETCH i.reportedBy LEFT JOIN FETCH i.assignedTeam")
    List<Incident> findAllWithAssociations();
}
