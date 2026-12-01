advent_of_code::solution!(1);
use std::collections::HashMap;

pub fn part_one(input: &str) -> Option<u64> {
    let mut map: HashMap<u64, u64> = HashMap::new();
    for x in input.lines() {
        let count = map.entry(x.parse().expect("invalid u64")).or_insert(0);
        *count += 1;
    }
    println!("{map:?}");

    let mut entries: Vec<_> = map.iter().collect();
    entries.sort_by(|a, b| b.1.cmp(a.1));

    let total: u64 = entries
        .into_iter()
        .take(3)
        .map(|(k, _)| *k as u64)
        .product();

    println!("{total:?}");
    Some(total)
}

pub fn part_two(input: &str) -> Option<u64> {
    let mut map: HashMap<u64, u64> = HashMap::new();
    for x in input.lines() {
        let count = map.entry(x.parse().expect("invalid u64")).or_insert(0);
        *count += 1;
    }
    println!("{map:?}");

    let mut entries: Vec<_> = map.iter().collect();
    entries.sort_by(|a, b| a.1.cmp(b.1));

    let total: u64 = entries
        .into_iter()
        .take(3)
        .map(|(k, _)| *k as u64)
        .product();

    println!("{total:?}");
    Some(total)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_part_one() {
        let result = part_one(&advent_of_code::template::read_file("examples", DAY));
        assert_eq!(result, Some(186276));
    }

    #[test]
    fn test_part_two() {
        let result = part_two(&advent_of_code::template::read_file("examples", DAY));
        assert_eq!(result, Some(193050));
    }
}
