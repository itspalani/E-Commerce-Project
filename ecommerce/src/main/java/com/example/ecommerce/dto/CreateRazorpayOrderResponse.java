
package com.example.ecommerce.dto;

public class CreateRazorpayOrderResponse {

    private String keyId;
    private String razorpayOrderId;
    private Long paymentId;
    private Long amount;
    private String currency;
    private String orderNumber;
    private String customerName;
    private String email;
    private String phone;

    public CreateRazorpayOrderResponse(
            String keyId,
            String razorpayOrderId,
            Long paymentId,
            Long amount,
            String currency,
            String orderNumber,
            String customerName,
            String email,
            String phone) {

        this.keyId = keyId;
        this.razorpayOrderId = razorpayOrderId;
        this.paymentId = paymentId;
        this.amount = amount;
        this.currency = currency;
        this.orderNumber = orderNumber;
        this.customerName = customerName;
        this.email = email;
        this.phone = phone;
    }

    public String getKeyId() {
        return keyId;
    }

    public String getRazorpayOrderId() {
        return razorpayOrderId;
    }

    public Long getPaymentId() {
        return paymentId;
    }

    public Long getAmount() {
        return amount;
    }

    public String getCurrency() {
        return currency;
    }

    public String getOrderNumber() {
        return orderNumber;
    }

    public String getCustomerName() {
        return customerName;
    }

    public String getEmail() {
        return email;
    }

    public String getPhone() {
        return phone;
    }
}
