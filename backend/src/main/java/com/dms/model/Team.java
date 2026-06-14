package com.dms.model;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "teams")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Team {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 100)
    private String name;

    @Column(nullable = false, length = 80)
    private String type;

    @Column(name = "lead_name", nullable = false, length = 100)
    private String leadName;

    @Column(nullable = false, length = 50)
    private String contact;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private Status status;

    @Column(nullable = false)
    private Integer capacity;

    @Column(name = "current_load", nullable = false)
    private Integer currentLoad;

    public enum Status {
        STANDBY, DEPLOYED, UNAVAILABLE
    }
}
