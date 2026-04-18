package com.urbangrowth.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.Field;
import lombok.*;
import java.time.LocalDateTime;

@Document(collection = "job_runs")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class JobRun {
    @Id
    private String id;

    @Field("job_name")
    private String jobName;

    private String status;

    private String details;

    @Field("started_at")
    private LocalDateTime startedAt;

    @Field("finished_at")
    private LocalDateTime finishedAt;
}
