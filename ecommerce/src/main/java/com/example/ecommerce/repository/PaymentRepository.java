
package com.example.ecommerce.repository;

import com.example.ecommerce.model.Payment;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface PaymentRepository extends JpaRepository<Payment, Long> {

    boolean existsByOrder_OrderId(Long orderId);

    Optional<Payment> findByPaymentIdAndOrder_User_Email(
            Long paymentId, String email);

    List<Payment> findByOrder_User_EmailOrderByCreatedAtDesc(
            String email);

    List<Payment> findAllByOrderByCreatedAtDesc();

    Optional<Payment> findByOrder_OrderId(Long orderId);

    Optional<Payment> findByRazorpayOrderIdAndOrder_User_Email(
            String razorpayOrderId, String email);
}
