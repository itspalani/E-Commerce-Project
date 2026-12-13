package com.example.ecommerce.repository;

import com.example.ecommerce.model.ReturnRequest;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ReturnRepository
        extends JpaRepository<ReturnRequest, Long> {

    Optional<ReturnRequest> findByOrder_OrderId(Long orderId);

    Optional<ReturnRequest> findByReturnIdAndUser_Email(
            Long returnId, String email);

    List<ReturnRequest> findByUser_EmailOrderByCreatedAtDesc(
            String email);

    List<ReturnRequest> findAllByOrderByCreatedAtDesc();
}