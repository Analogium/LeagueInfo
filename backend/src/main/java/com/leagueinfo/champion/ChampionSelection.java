package com.leagueinfo.champion;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;

import java.time.Instant;

/**
 * One row per champion a user has ticked. Absence of a row means "not ticked",
 * so unticking is a delete rather than a flag update.
 */
@Entity
@Table(
        name = "champion_selections",
        uniqueConstraints = @UniqueConstraint(
                name = "ux_champion_selections_user_champion",
                columnNames = {"user_id", "champion_id"}
        )
)
public class ChampionSelection {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    /** Data Dragon champion id, e.g. "Ahri", "MonkeyKing". */
    @Column(name = "champion_id", nullable = false, length = 64)
    private String championId;

    @Column(name = "created_at", nullable = false, updatable = false, insertable = false)
    private Instant createdAt;

    protected ChampionSelection() {
        // for JPA
    }

    public ChampionSelection(Long userId, String championId) {
        this.userId = userId;
        this.championId = championId;
    }

    public Long getId() {
        return id;
    }

    public Long getUserId() {
        return userId;
    }

    public String getChampionId() {
        return championId;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }
}
