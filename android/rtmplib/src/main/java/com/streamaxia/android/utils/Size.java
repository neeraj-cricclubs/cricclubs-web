package com.streamaxia.android.utils;

import java.util.ArrayList;
import java.util.List;

/**
 * Created by razvanchelemen on 15/09/2017.
 */

public class Size {
    public int width;
    public int height;

    public static List<String> sizeArrayToStringArray(List<Size> sizes) {
        List<String> res = new ArrayList<>();
        for(Size s:sizes) {
            res.add(s.toString());
        }

        return res;
    }

    public Size(int width, int height) {
        this.width = width;
        this.height = height;
    }

    @Override
    public String toString() {
        return width + "x" + height;
    }

}
