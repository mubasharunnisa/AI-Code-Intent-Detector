package com.intentdetector.repository;

import com.intentdetector.entity.IntentLog;
import com.intentdetector.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface IntentLogRepository extends JpaRepository<IntentLog, Long> {

    /**
     * GET /admin/logs — all logs with User eagerly loaded (prevents N+1).
     */
    @Query("SELECT il FROM IntentLog il JOIN FETCH il.user ORDER BY il.createdAt DESC")
    List<IntentLog> findAllLogsEagerly();

    /**
     * GET /api/history — current user's logs, newest first.
     */
    List<IntentLog> findByUserOrderByCreatedAtDesc(User user);
}
