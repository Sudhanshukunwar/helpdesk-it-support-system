package com.helpdesk.repository;

import com.helpdesk.entity.Ticket;
import com.helpdesk.entity.TicketStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import org.springframework.data.jpa.repository.Lock;
import jakarta.persistence.LockModeType;
import java.util.Optional;
import java.time.LocalDateTime;
import java.util.Collection;
import java.util.List;

public interface TicketRepository extends JpaRepository<Ticket, Long> {
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select t from Ticket t where t.id = :id")
    Optional<Ticket> forUpdate(@Param("id") Long id);

    // Also catch a late reply or closure between scheduler runs.
    @Query("""
        select t.id from Ticket t where t.responseEscalatedAt is null
        and t.responseDueAt < :now
        and (t.firstResponseAt > t.responseDueAt or
            (t.firstResponseAt is null and (t.resolvedAt is null or t.resolvedAt > t.responseDueAt)))
        order by t.id
        """)
    List<Long> missedResponses(@Param("now") LocalDateTime now);

    List<Ticket> findAllByOrderByCreatedAtDesc();
    List<Ticket> findByCreatedByIdOrderByCreatedAtDesc(Long userId);

    @Query("select t from Ticket t where t.assignedTo is null or t.assignedTo.id = :id order by t.createdAt desc")
    List<Ticket> findVisibleToSupport(@Param("id") Long id);

    List<Ticket> findByStatusInAndSlaBreachedFalseAndDueAtBefore(Collection<TicketStatus> statuses, LocalDateTime now);
}
