package com.dms.service;

import com.dms.dto.TeamRequest;
import com.dms.model.Team;
import com.dms.repository.TeamRepository;
import com.dms.websocket.EventPublisher;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class TeamService {

    private final TeamRepository teamRepository;
    private final EventPublisher eventPublisher;

    @Transactional(readOnly = true)
    public Page<Team> getAll(Pageable pageable) {
        return teamRepository.findAll(pageable);
    }

    @Transactional(readOnly = true)
    public Team getById(Long id) {
        return teamRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Team not found: " + id));
    }

    @Transactional
    public Team create(TeamRequest request) {
        Team team = Team.builder()
                .name(request.getName())
                .type(request.getType())
                .leadName(request.getLeadName())
                .contact(request.getContact())
                .status(request.getStatus() != null ? request.getStatus() : Team.Status.STANDBY)
                .capacity(request.getCapacity())
                .currentLoad(request.getCurrentLoad() != null ? request.getCurrentLoad() : 0)
                .build();
        Team saved = teamRepository.save(team);
        eventPublisher.broadcastTeamUpdate(saved);
        return saved;
    }

    @Transactional
    public Team update(Long id, TeamRequest request) {
        Team team = getById(id);
        team.setName(request.getName());
        team.setType(request.getType());
        team.setLeadName(request.getLeadName());
        team.setContact(request.getContact());
        if (request.getStatus() != null) team.setStatus(request.getStatus());
        team.setCapacity(request.getCapacity());
        if (request.getCurrentLoad() != null) team.setCurrentLoad(request.getCurrentLoad());
        Team saved = teamRepository.save(team);
        eventPublisher.broadcastTeamUpdate(saved);
        return saved;
    }

    @Transactional
    public void delete(Long id) {
        if (!teamRepository.existsById(id)) throw new RuntimeException("Team not found: " + id);
        teamRepository.deleteById(id);
        eventPublisher.broadcastTeamUpdate(id);
    }
}
