package com.urbangrowth.repository;

import com.urbangrowth.model.JobRun;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface JobRunRepository extends MongoRepository<JobRun, String> {
    List<JobRun> findTop10ByOrderByStartedAtDesc();
}
