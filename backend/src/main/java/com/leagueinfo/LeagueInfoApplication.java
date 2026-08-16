package com.leagueinfo;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.ConfigurationPropertiesScan;

@SpringBootApplication
@ConfigurationPropertiesScan
public class LeagueInfoApplication {

    public static void main(String[] args) {
        SpringApplication.run(LeagueInfoApplication.class, args);
    }
}
