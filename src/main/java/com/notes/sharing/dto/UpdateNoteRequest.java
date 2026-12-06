package com.notes.sharing.dto;

import lombok.*;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class UpdateNoteRequest {
    private String title;
    private String contents;
    private String noteType;
    private String visibility;
    private String color;
    private Boolean isDraft;
    private java.time.LocalDateTime startDate;
    private java.time.LocalDateTime endDate;
}
