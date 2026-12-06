package com.notes.sharing.dto;

import lombok.*;
import java.time.LocalDateTime;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class NoteResponse {
    private Long noteID;
    private Integer userNoteNumber;
    private Long ownerId;
    private String title;
    private String contents;
    private String noteType;
    private String color;
    private Boolean isPinned;
    private Boolean isDraft;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private String visibility;
    private LocalDateTime startDate;
    private LocalDateTime endDate;
    private String ownerUsername;
    // Only filled for notes shared with the requester (shared-with-me).
    private String permission;
    private Boolean isFavorite;
}
