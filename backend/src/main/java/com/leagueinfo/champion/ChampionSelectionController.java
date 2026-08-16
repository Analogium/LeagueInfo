package com.leagueinfo.champion;

import com.leagueinfo.security.AuthenticatedUser;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/me/champions")
@Validated
public class ChampionSelectionController {

    /** Data Dragon champion ids are alphanumeric, e.g. "Ahri", "MonkeyKing", "Kaisa". */
    private static final String CHAMPION_ID_PATTERN = "^[A-Za-z0-9]{1,64}$";

    private final ChampionSelectionService service;

    public ChampionSelectionController(ChampionSelectionService service) {
        this.service = service;
    }

    @GetMapping
    public List<String> list(@AuthenticationPrincipal AuthenticatedUser user) {
        return service.listSelected(user.id());
    }

    @PutMapping("/{championId}")
    public ResponseEntity<Void> select(
            @AuthenticationPrincipal AuthenticatedUser user,
            @PathVariable @NotBlank @Size(max = 64) @Pattern(regexp = CHAMPION_ID_PATTERN) String championId) {
        service.select(user.id(), championId);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/{championId}")
    public ResponseEntity<Void> deselect(
            @AuthenticationPrincipal AuthenticatedUser user,
            @PathVariable @NotBlank @Size(max = 64) @Pattern(regexp = CHAMPION_ID_PATTERN) String championId) {
        service.deselect(user.id(), championId);
        return ResponseEntity.noContent().build();
    }
}
