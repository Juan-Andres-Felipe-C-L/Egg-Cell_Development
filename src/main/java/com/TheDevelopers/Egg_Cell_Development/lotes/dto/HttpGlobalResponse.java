package com.TheDevelopers.Egg_Cell_Development.lotes.dto;

import lombok.Data;

@Data
public class HttpGlobalResponse<T> {
    private String message;
    private T data;
}
