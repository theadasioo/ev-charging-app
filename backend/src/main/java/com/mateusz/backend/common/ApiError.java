package com.mateusz.backend.common;

public record ApiError(int status, String message) {
}