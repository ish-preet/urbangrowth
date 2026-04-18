package com.urbangrowth.repository;

import com.urbangrowth.model.InfrastructureProject;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface InfrastructureProjectRepository extends MongoRepository<InfrastructureProject, String> {
    List<InfrastructureProject> findByCityIgnoreCase(String city);
    Optional<InfrastructureProject> findByNameIgnoreCaseAndCityIgnoreCase(String name, String city);
}
