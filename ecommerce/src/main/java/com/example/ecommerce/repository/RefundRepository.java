package com.example.ecommerce.repository;

import com.example.ecommerce.model.Refund;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface RefundRepository extends JpaRepository<Refund, Long> {

    Optional<Refund> findByReturnRequest_ReturnId(Long returnId);

    List<Refund> findByPayment_Order_User_EmailOrderByCreatedAtDesc(
            String email);

    List<Refund> findAllByOrderByCreatedAtDesc();
}