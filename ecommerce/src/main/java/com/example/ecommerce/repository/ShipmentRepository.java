package com.example.ecommerce.repository;

import com.example.ecommerce.model.Shipment;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ShipmentRepository
        extends JpaRepository<Shipment, Long> {

    boolean existsByOrder_OrderId(Long orderId);

    Optional<Shipment> findByOrder_OrderId(Long orderId);

    Optional<Shipment> findByShipmentIdAndOrder_User_Email(
            Long shipmentId, String email);

    List<Shipment> findByOrder_User_EmailOrderByCreatedAtDesc(
            String email);

    List<Shipment> findAllByOrderByCreatedAtDesc();
}