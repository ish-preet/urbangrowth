package com.urbangrowth;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class UrbanGrowthApplication {
    public static void main(String[] args) {
        SpringApplication.run(UrbanGrowthApplication.class, args);
    }
}
