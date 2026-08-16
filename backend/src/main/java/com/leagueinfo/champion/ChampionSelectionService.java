package com.leagueinfo.champion;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class ChampionSelectionService {

    private final ChampionSelectionRepository repository;

    public ChampionSelectionService(ChampionSelectionRepository repository) {
        this.repository = repository;
    }

    @Transactional(readOnly = true)
    public List<String> listSelected(Long userId) {
        return repository.findChampionIdsByUserId(userId);
    }

    /** Idempotent: ticking an already ticked champion is a no-op. */
    @Transactional
    public void select(Long userId, String championId) {
        if (repository.existsByUserIdAndChampionId(userId, championId)) {
            return;
        }
        try {
            repository.saveAndFlush(new ChampionSelection(userId, championId));
        } catch (DataIntegrityViolationException e) {
            // Concurrent double-click on the same champion; the row already exists.
        }
    }

    /** Idempotent: unticking a champion that was not ticked is a no-op. */
    @Transactional
    public void deselect(Long userId, String championId) {
        repository.deleteByUserIdAndChampionId(userId, championId);
    }
}
