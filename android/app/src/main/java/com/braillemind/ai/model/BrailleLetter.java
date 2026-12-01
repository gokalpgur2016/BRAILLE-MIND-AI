package com.braillemind.ai.model;

public class BrailleLetter {
    public final String letter;
    public final int[] dots;
    public final String group;
    public final String spokenHint;
    public final String tactileTip;

    public BrailleLetter(String letter, int[] dots, String group, String spokenHint, String tactileTip) {
        this.letter = letter;
        this.dots = dots;
        this.group = group;
        this.spokenHint = spokenHint;
        this.tactileTip = tactileTip;
    }

    public boolean hasDot(int dot) {
        for (int d : dots) {
            if (d == dot) return true;
        }
        return false;
    }
}
