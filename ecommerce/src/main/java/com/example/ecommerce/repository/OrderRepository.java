package com.example.ecommerce.repository;

import com.example.ecommerce.model.CustomerOrder;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface OrderRepository
        extends JpaRepository<CustomerOrder, Long> {

    List<CustomerOrder> findByUser_EmailOrderByCreatedAtDesc(
            String email);

    Optional<CustomerOrder> findByOrderIdAndUser_Email(
            Long orderId, String email);

    List<CustomerOrder> findAllByOrderByCreatedAtDesc();
}