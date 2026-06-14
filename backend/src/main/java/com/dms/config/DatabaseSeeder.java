package com.dms.config;

import com.dms.model.*;
import com.dms.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Component
@RequiredArgsConstructor
public class DatabaseSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final TeamRepository teamRepository;
    private final IncidentRepository incidentRepository;
    private final ResourceRepository resourceRepository;
    private final AlertRepository alertRepository;
    private final IncidentLogRepository incidentLogRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) throws Exception {
        // Seed users if empty
        if (userRepository.count() == 0) {
            String encodedPassword = passwordEncoder.encode("password123");
            User admin = userRepository.save(User.builder()
                .name("Admin User")
                .email("admin@dms.gov")
                .passwordHash(encodedPassword)
                .role(User.Role.ADMIN)
                .build());

            User operator = userRepository.save(User.builder()
                .name("Operator One")
                .email("operator@dms.gov")
                .passwordHash(encodedPassword)
                .role(User.Role.OPERATOR)
                .build());

            User viewer = userRepository.save(User.builder()
                .name("Field Viewer")
                .email("viewer@dms.gov")
                .passwordHash(encodedPassword)
                .role(User.Role.VIEWER)
                .build());

            // Seed teams if empty
            if (teamRepository.count() == 0) {
                Team team1 = teamRepository.save(Team.builder().name("Alpha Search & Rescue").type("Search & Rescue").leadName("Capt. Marcus Rhodes").contact("+1-555-0101").status(Team.Status.DEPLOYED).capacity(12).currentLoad(8).build());
                Team team2 = teamRepository.save(Team.builder().name("Bravo Fire Response").type("Fire & Hazmat").leadName("Lt. Sarah Chen").contact("+1-555-0102").status(Team.Status.STANDBY).capacity(10).currentLoad(0).build());
                Team team3 = teamRepository.save(Team.builder().name("Charlie Medical Unit").type("Medical").leadName("Dr. Priya Nair").contact("+1-555-0103").status(Team.Status.DEPLOYED).capacity(8).currentLoad(6).build());
                Team team4 = teamRepository.save(Team.builder().name("Delta Infrastructure").type("Engineering").leadName("Eng. James Okafor").contact("+1-555-0104").status(Team.Status.UNAVAILABLE).capacity(15).currentLoad(0).build());

                // Seed incidents if empty
                if (incidentRepository.count() == 0) {
                    Incident inc1 = incidentRepository.save(Incident.builder()
                        .title("Downtown High-Rise Fire")
                        .description("Multiple-floor blaze reported at downtown high-rise. Residents trapped on floors 12-15. Fire spreading rapidly.")
                        .type(Incident.IncidentType.FIRE)
                        .severity(Incident.Severity.CRITICAL)
                        .status(Incident.Status.ACTIVE)
                        .latitude(new BigDecimal("40.7128000"))
                        .longitude(new BigDecimal("-74.0060000"))
                        .locationName("Manhattan, New York, NY")
                        .reportedBy(admin)
                        .assignedTeam(team2)
                        .createdAt(LocalDateTime.now().minusHours(2))
                        .updatedAt(LocalDateTime.now().minusHours(1))
                        .build());

                    Incident inc2 = incidentRepository.save(Incident.builder()
                        .title("Coastal Flooding — Sector 7")
                        .description("Storm surge has flooded residential areas. Over 200 families displaced. Water levels rising.")
                        .type(Incident.IncidentType.FLOOD)
                        .severity(Incident.Severity.HIGH)
                        .status(Incident.Status.RESPONDING)
                        .latitude(new BigDecimal("25.7617000"))
                        .longitude(new BigDecimal("-80.1918000"))
                        .locationName("Miami Beach, FL")
                        .reportedBy(operator)
                        .assignedTeam(team1)
                        .createdAt(LocalDateTime.now().minusHours(5))
                        .updatedAt(LocalDateTime.now().minusHours(3))
                        .build());

                    Incident inc3 = incidentRepository.save(Incident.builder()
                        .title("Chemical Plant Leak — Industrial Zone")
                        .description("Toxic chemical release at processing facility. Evacuation radius 500m established. Hazmat team requested.")
                        .type(Incident.IncidentType.CHEMICAL)
                        .severity(Incident.Severity.CRITICAL)
                        .status(Incident.Status.RESPONDING)
                        .latitude(new BigDecimal("29.7604000"))
                        .longitude(new BigDecimal("-95.3698000"))
                        .locationName("Houston Industrial Zone, TX")
                        .reportedBy(admin)
                        .createdAt(LocalDateTime.now().minusHours(8))
                        .updatedAt(LocalDateTime.now().minusHours(6))
                        .build());

                    Incident inc4 = incidentRepository.save(Incident.builder()
                        .title("Bridge Structural Failure")
                        .description("Partial collapse of highway overpass. Two vehicles involved. Structural integrity compromised.")
                        .type(Incident.IncidentType.INFRASTRUCTURE)
                        .severity(Incident.Severity.HIGH)
                        .status(Incident.Status.MONITORING)
                        .latitude(new BigDecimal("34.0522000"))
                        .longitude(new BigDecimal("-118.2437000"))
                        .locationName("Los Angeles, CA")
                        .reportedBy(operator)
                        .assignedTeam(team4)
                        .createdAt(LocalDateTime.now().minusHours(12))
                        .updatedAt(LocalDateTime.now().minusHours(10))
                        .build());

                    Incident inc5 = incidentRepository.save(Incident.builder()
                        .title("Mass Casualty Medical Event")
                        .description("Multi-vehicle collision on interstate. 15+ casualties reported. Mobile triage unit deployed.")
                        .type(Incident.IncidentType.MEDICAL)
                        .severity(Incident.Severity.MEDIUM)
                        .status(Incident.Status.RESOLVED)
                        .latitude(new BigDecimal("41.8781000"))
                        .longitude(new BigDecimal("-87.6298000"))
                        .locationName("Chicago, IL")
                        .reportedBy(admin)
                        .assignedTeam(team3)
                        .createdAt(LocalDateTime.now().minusHours(24))
                        .updatedAt(LocalDateTime.now().minusHours(20))
                        .resolvedAt(LocalDateTime.now().minusHours(18))
                        .build());

                    // Seed resources if empty
                    if (resourceRepository.count() == 0) {
                        resourceRepository.save(Resource.builder().name("Fire Trucks").category("Vehicles").totalCount(20).availableCount(8).deployedCount(12).unit("vehicles").build());
                        resourceRepository.save(Resource.builder().name("Ambulances").category("Vehicles").totalCount(30).availableCount(18).deployedCount(12).unit("vehicles").build());
                        resourceRepository.save(Resource.builder().name("Rescue Helicopters").category("Aircraft").totalCount(8).availableCount(3).deployedCount(5).unit("aircraft").build());
                        resourceRepository.save(Resource.builder().name("Emergency Medical Kits").category("Medical").totalCount(500).availableCount(220).deployedCount(280).unit("kits").build());
                        resourceRepository.save(Resource.builder().name("Water Pumps").category("Equipment").totalCount(40).availableCount(10).deployedCount(30).unit("units").build());
                        resourceRepository.save(Resource.builder().name("Hazmat Suits").category("Safety Gear").totalCount(120).availableCount(75).deployedCount(45).unit("suits").build());

                        // Seed alerts if empty
                        if (alertRepository.count() == 0) {
                            alertRepository.save(Alert.builder().incident(inc1).message("CRITICAL: Downtown High-Rise Fire reported. All available units mobilize immediately.").severity(Alert.Severity.CRITICAL).type(Alert.AlertType.SYSTEM).sentAt(LocalDateTime.now().minusHours(2)).acknowledged(false).build());
                            alertRepository.save(Alert.builder().incident(inc1).message("Fire spreading to adjacent floors. Evacuation route compromised on north side.").severity(Alert.Severity.CRITICAL).type(Alert.AlertType.PUSH).sentAt(LocalDateTime.now().minusMinutes(90)).acknowledged(false).build());
                            alertRepository.save(Alert.builder().incident(inc2).message("HIGH: Coastal flooding reported in Sector 7. Residents advised to evacuate immediately.").severity(Alert.Severity.HIGH).type(Alert.AlertType.SYSTEM).sentAt(LocalDateTime.now().minusHours(5)).acknowledged(true).acknowledgedBy(admin).build());
                            alertRepository.save(Alert.builder().incident(inc2).message("Water levels rising. National Guard units requested for large-scale evacuation.").severity(Alert.Severity.HIGH).type(Alert.AlertType.SMS).sentAt(LocalDateTime.now().minusHours(4)).acknowledged(true).acknowledgedBy(admin).build());
                            alertRepository.save(Alert.builder().incident(inc3).message("CRITICAL: Chemical plant leak in Industrial Zone. Hazmat protocol activated.").severity(Alert.Severity.CRITICAL).type(Alert.AlertType.SYSTEM).sentAt(LocalDateTime.now().minusHours(8)).acknowledged(false).build());
                            alertRepository.save(Alert.builder().incident(inc3).message("Evacuation zone expanded to 750m radius. Shelter-in-place orders issued for nearby communities.").severity(Alert.Severity.HIGH).type(Alert.AlertType.PUSH).sentAt(LocalDateTime.now().minusHours(7)).acknowledged(false).build());
                            alertRepository.save(Alert.builder().incident(inc4).message("Bridge structural failure detected. Highway 101 closed in both directions.").severity(Alert.Severity.HIGH).type(Alert.AlertType.SYSTEM).sentAt(LocalDateTime.now().minusHours(12)).acknowledged(true).acknowledgedBy(operator).build());
                            alertRepository.save(Alert.builder().incident(inc4).message("Engineering assessment complete. Controlled demolition may be required.").severity(Alert.Severity.MEDIUM).type(Alert.AlertType.SYSTEM).sentAt(LocalDateTime.now().minusHours(10)).acknowledged(true).acknowledgedBy(operator).build());
                            alertRepository.save(Alert.builder().incident(inc5).message("Medical mass casualty event — triage complete. 15 patients stabilized.").severity(Alert.Severity.MEDIUM).type(Alert.AlertType.SYSTEM).sentAt(LocalDateTime.now().minusHours(22)).acknowledged(true).acknowledgedBy(admin).build());
                            alertRepository.save(Alert.builder().incident(inc5).message("Incident resolved. All casualties transported to regional medical centers.").severity(Alert.Severity.LOW).type(Alert.AlertType.SYSTEM).sentAt(LocalDateTime.now().minusHours(18)).acknowledged(true).acknowledgedBy(admin).build());
                        }

                        // Seed incident logs if empty
                        if (incidentLogRepository.count() == 0) {
                            incidentLogRepository.save(IncidentLog.builder().incident(inc1).action("Incident Created").performedBy("admin@dms.gov").notes("Initial report from fire department dispatch.").timestamp(LocalDateTime.now().minusHours(2)).build());
                            incidentLogRepository.save(IncidentLog.builder().incident(inc1).action("Team Assigned").performedBy("admin@dms.gov").notes("Bravo Fire Response team assigned.").timestamp(LocalDateTime.now().minusHours(2)).build());
                            incidentLogRepository.save(IncidentLog.builder().incident(inc1).action("Status Updated: ACTIVE").performedBy("operator@dms.gov").notes("Confirmed active, resources deployed.").timestamp(LocalDateTime.now().minusHours(1)).build());
                            incidentLogRepository.save(IncidentLog.builder().incident(inc2).action("Incident Created").performedBy("operator@dms.gov").notes("Storm surge reports from coastal monitoring.").timestamp(LocalDateTime.now().minusHours(5)).build());
                            incidentLogRepository.save(IncidentLog.builder().incident(inc2).action("Team Assigned").performedBy("operator@dms.gov").notes("Alpha Search & Rescue deployed.").timestamp(LocalDateTime.now().minusHours(5)).build());
                            incidentLogRepository.save(IncidentLog.builder().incident(inc2).action("Status Updated: RESPONDING").performedBy("operator@dms.gov").notes("Rescue boats in water, evacuation underway.").timestamp(LocalDateTime.now().minusHours(3)).build());
                            incidentLogRepository.save(IncidentLog.builder().incident(inc3).action("Incident Created").performedBy("admin@dms.gov").notes("Chemical alarm triggered at facility.").timestamp(LocalDateTime.now().minusHours(8)).build());
                            incidentLogRepository.save(IncidentLog.builder().incident(inc3).action("Alert Generated").performedBy("SYSTEM").notes("Auto-alert: CRITICAL severity incident created.").timestamp(LocalDateTime.now().minusHours(8)).build());
                            incidentLogRepository.save(IncidentLog.builder().incident(inc4).action("Incident Created").performedBy("operator@dms.gov").notes("Report from motorists and CCTV monitoring.").timestamp(LocalDateTime.now().minusHours(12)).build());
                            incidentLogRepository.save(IncidentLog.builder().incident(inc5).action("Incident Resolved").performedBy("admin@dms.gov").notes("All patients accounted for, scene clear.").timestamp(LocalDateTime.now().minusHours(18)).build());
                        }
                    }
                }
            }
        }
    }
}
