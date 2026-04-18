package com.urbangrowth.repository;

import com.urbangrowth.model.Zone;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ZoneRepository extends MongoRepository<Zone, String> {
    List<Zone> findByCityIgnoreCaseOrderByGrowthScoreDesc(String city);
    List<Zone> findByClassificationIgnoreCaseOrderByGrowthScoreDesc(String classification);
    Optional<Zone> findByCityIgnoreCaseAndAreaIgnoreCase(String city, String area);
    boolean existsByCityIgnoreCaseAndAreaIgnoreCase(String city, String area);
}
