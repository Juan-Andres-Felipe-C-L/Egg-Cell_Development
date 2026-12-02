package com.TheDevelopers.Egg_Cell_Development.usuarios.service;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;
import java.util.Date;
import javax.crypto.SecretKey;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Service
public class JwtService {

    @Value("${security.jwt.secret-key}")
    private String secretKey;

    @Value("${security.jwt.token-expiration}")
    private Long tokenExpiration;

    public String generateToken(Long userId, String username, Long roleId) {
        Date now = new Date();
        return Jwts.builder()
                .claim("userId", userId)
                .claim("rolId", roleId)
                .subject(username)
                .issuedAt(now)
                .expiration(new Date(now.getTime() + tokenExpiration))
                .signWith(getSignKey())
                .compact();
    }

    public boolean isTokenValid(String token) {
        try {
            readClaims(token);
            return true;
        } catch (Exception exception) {
            return false;
        }
    }

    public String extractUsername(String token) {
        return readClaims(token).getSubject();
    }

    public Long extractUserId(String token) {
        return readClaims(token).get("userId", Long.class);
    }

    public Long extractRoleId(String token) {
        return readClaims(token).get("rolId", Long.class);
    }

    private Claims readClaims(String token) {
        return Jwts.parser()
                .verifyWith(getSignKey())
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }

    private SecretKey getSignKey() {
        return Keys.hmacShaKeyFor(Decoders.BASE64.decode(secretKey));
    }
}
