package com.jnleyva.nextmove_backend;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class NextmoveBackendApplication {

	public static void main(String[] args) {
		SpringApplication.run(NextmoveBackendApplication.class, args);
	}

}
