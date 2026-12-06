package com.notes.sharing.controller;

import com.notes.sharing.dto.CreateNoteRequest;
import com.notes.sharing.dto.NoteResponse;
import com.notes.sharing.dto.PinRequest;
import com.notes.sharing.dto.UpdateNoteRequest;
import com.notes.sharing.service.NoteService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import com.notes.sharing.security.CurrentUserId;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/notes")
@RequiredArgsConstructor
public class NoteController {

    private final NoteService noteService;

    @PostMapping
    public ResponseEntity<NoteResponse> create(@Valid @RequestBody CreateNoteRequest req, @CurrentUserId Long userId) {
        NoteResponse res = noteService.createNote(req, userId);
        return ResponseEntity.status(HttpStatus.CREATED)
                .header("Location", "/api/notes/" + res.getNoteID())
                .body(res);
    }

    @GetMapping("/{id}")
    public ResponseEntity<NoteResponse> getOne(
            @PathVariable Long id,
            @CurrentUserId Long userId) {
        Long requesterId = userId;
        return ResponseEntity.ok(noteService.getNote(id, requesterId));
    }

    @PutMapping("/{id}")
    public ResponseEntity<NoteResponse> update(
            @PathVariable Long id,
            @RequestBody UpdateNoteRequest body,
            @CurrentUserId Long userId) {
        Long requesterId = userId;
        return ResponseEntity.ok(noteService.updateNote(id, requesterId, body.getTitle(), body.getContents(),
                body.getNoteType(), body.getVisibility(), body.getColor(), body.getIsDraft(),
                body.getStartDate(), body.getEndDate()));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(
            @PathVariable Long id,
            @CurrentUserId Long userId) {
        Long requesterId = userId;
        noteService.deleteNote(id, requesterId);
        return ResponseEntity.noContent().build();
    }

    @GetMapping
    public ResponseEntity<List<NoteResponse>> myNotes(
            @RequestParam(required = false) String type,
            @CurrentUserId Long userId) {
        if (type != null) {
            return ResponseEntity.ok(noteService.myNotesByType(userId, type));
        }
        return ResponseEntity.ok(noteService.myNotes(userId));
    }

    @GetMapping("/number/{n}")
    public ResponseEntity<NoteResponse> getByNumber(
            @PathVariable int n,
            @CurrentUserId Long userId) {
        return ResponseEntity.ok(noteService.getMyNoteByNumber(userId, n));
    }

    @GetMapping("/upcoming")
    public ResponseEntity<List<NoteResponse>> upcoming(
            @RequestParam String from,
            @RequestParam String to,
            @CurrentUserId Long userId) {
        return ResponseEntity.ok(noteService.upcoming(
                userId,
                LocalDateTime.parse(from),
                LocalDateTime.parse(to)));
    }

    @PutMapping("/{id}/pin")
    public ResponseEntity<NoteResponse> setPinned(
            @PathVariable Long id,
            @RequestBody PinRequest body,
            @CurrentUserId Long userId) {
        Boolean pinned = body.getIsPinned() != null ? body.getIsPinned() : true;
        return ResponseEntity.ok(noteService.setPinned(id, userId, pinned));
    }
}
