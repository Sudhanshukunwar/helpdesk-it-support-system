package com.helpdesk.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "tickets")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Ticket {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String title;

    @Column(columnDefinition = "TEXT")
    private String description;

    private String category;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private TicketStatus status;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Priority priority;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    private User createdBy;

    @ManyToOne(fetch = FetchType.LAZY)
    private User assignedTo;

    private LocalDateTime createdAt;
    private LocalDateTime dueAt;
    private LocalDateTime resolvedAt;
    // Null deadline keeps historical tickets outside this new SLA.
    private LocalDateTime responseDueAt;
    private LocalDateTime firstResponseAt;
    private LocalDateTime responseEscalatedAt;

    public boolean missedResponse(LocalDateTime now) {
        if (responseDueAt == null) return false;
        LocalDateTime end = firstResponseAt != null ? firstResponseAt : resolvedAt;
        return responseEscalatedAt != null || (end == null ? now : end).isAfter(responseDueAt);
    }

    @Builder.Default
    private boolean slaBreached = false;

    @PrePersist
    void onCreate() { createdAt = LocalDateTime.now(); }
}
