package com.dms.repository;

import com.dms.model.Alert;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AlertRepository extends JpaRepository<Alert, Long> {
    Page<Alert> findByAcknowledged(boolean acknowledged, Pageable pageable);
    List<Alert> findByAcknowledgedFalseOrderBySentAtDesc();
    long countByAcknowledgedFalse();
    Page<Alert> findByOrderBySentAtDesc(Pageable pageable);
}
