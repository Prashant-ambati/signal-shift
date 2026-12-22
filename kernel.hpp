struct Trial {
  int pair, layout, present, error, ms;
};
vector<Trial> load() {
  ifstream f("reference.csv");
  string line;
  getline(f, line);
  vector<Trial> result;
  while (getline(f, line)) {
    replace(line.begin(), line.end(), ',', ' ');
    istringstream stream(line);
    int seed, pair, target, answer, ms;
    string layout;
    if (!(stream >> seed >> pair >> layout >> target >> answer >> ms))
      throw runtime_error("Malformed trial");
    result.push_back(
        {pair, layout == "Cued", target >= 0, answer != int(target >= 0), ms});
  }
  if (result.size() != 16)
    throw runtime_error("Expected 16 fixture trials");
  return result;
}
double binomial(int n, int k) {
  double prob = 0;
  for (int j = 0; j <= k; j++)
    prob +=
        exp(lgamma(n + 1) - lgamma(j + 1) - lgamma(n - j + 1) - n * log(2.));
  return min(1., 2 * prob);
}
Table run(const vector<Trial> &trials) {
  Table result;
  for (int cost = 0; cost <= 5000; cost += 100)
    for (int target : {0, 1}) {
      int n = 0, a = 0, b = 0;
      double left = 0, right = 0, x = 0, y = 0;
      for (auto &l : trials)
        if (!l.layout && l.present == target)
          for (auto &r : trials)
            if (r.layout && r.pair == l.pair) {
              n++;
              x += l.error;
              y += r.error;
              if (l.error > r.error)
                a++;
              if (l.error < r.error)
                b++;
              left += l.ms + cost * l.error;
              right += r.ms + cost * r.error;
            }
      if (!n)
        throw runtime_error("Unmatched trials");
      result.push_back({double(cost), double(target), double(n), x, y, left / n,
                        right / n, (left - right) / n, double(a + b),
                        binomial(a + b, min(a, b))});
    }
  return result;
}
