package com.vaidmassas;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.data.jpa.repository.config.EnableJpaAuditing;

@SpringBootApplication
@EnableJpaAuditing
public class VaidmassasApplication {

    public static void main(String[] args) {
        SpringApplication.run(VaidmassasApplication.class, args);
    }
}