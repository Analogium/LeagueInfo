package com.leagueinfo.champion;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface ChampionSelectionRepository extends JpaRepository<ChampionSelection, Long> {

    @Query("select s.championId from ChampionSelection s where s.userId = :userId order by s.championId")
    List<String> findChampionIdsByUserId(Long userId);

    boolean existsByUserIdAndChampionId(Long userId, String championId);

    long deleteByUserIdAndChampionId(Long userId, String championId);
}
