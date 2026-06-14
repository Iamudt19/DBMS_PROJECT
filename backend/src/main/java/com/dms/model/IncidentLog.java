package com.dms.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "incident_logs")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class IncidentLog {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "incident_id", nullable = false)
    @com.fasterxml.jackson.annotation.JsonIgnore
    private Incident incident;

    @Column(nullable = false, length = 200)
    private String action;

    @Column(name = "performed_by", length = 150)
    private String performedBy;

    @Column(columnDefinition = "TEXT")
    private String notes;

    @Column(nullable = false)
    private LocalDateTime timestamp;

    @PrePersist
    protected void onCreate() {
        timestamp = LocalDateTime.now();
    }
}
