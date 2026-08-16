package com.leagueinfo.security;

/** Principal placed in the SecurityContext once a request's JWT has been verified. */
public record AuthenticatedUser(Long id, String email) {
}
